
package com.shareshelf.service;

import com.shareshelf.dto.request.*;
import com.shareshelf.dto.response.*;
import com.shareshelf.entity.*;
import com.shareshelf.repository.*;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.time.LocalDateTime;
import java.util.Comparator;
import java.util.List;

@Service
@RequiredArgsConstructor
public class CommunityActivityService {

    private final CommunityRepository communityRepository;
    private final CommunityMemberRepository communityMemberRepository;
    private final CommunityBookSuggestionRepository suggestionRepository;
    private final CommunityBookPollRepository pollRepository;
    private final CommunityPollOptionRepository optionRepository;
    private final CommunityPollVoteRepository voteRepository;
    private final CommunityMessageRepository messageRepository;

    @Transactional(readOnly = true)
    public List<CommunityBookSuggestionResponseDto> getSuggestions(
            Long communityId,
            User currentUser) {

        checkMembership(communityId, currentUser);

        return suggestionRepository
                .findAllByCommunityIdOrderByCreatedAtDesc(communityId)
                .stream()
                .map(this::toSuggestionResponse)
                .toList();
    }

    @Transactional
    public CommunityBookSuggestionResponseDto createSuggestion(
            Long communityId,
            CommunityBookSuggestionRequestDto request,
            User currentUser) {

        checkMembership(communityId, currentUser);

        CommunityBookSuggestion suggestion = CommunityBookSuggestion.builder()
                .community(findCommunity(communityId))
                .suggestedBy(currentUser)
                .title(request.getTitle().trim())
                .author(request.getAuthor().trim())
                .coverImageUrl(clean(request.getCoverImageUrl()))
                .reason(clean(request.getReason()))
                .build();

        return toSuggestionResponse(suggestionRepository.save(suggestion));
    }

    @Transactional(readOnly = true)
    public List<CommunityBookPollResponseDto> getPolls(
            Long communityId,
            User currentUser) {

        checkMembership(communityId, currentUser);

        return pollRepository
                .findAllByCommunityIdOrderByCreatedAtDesc(communityId)
                .stream()
                .map(poll -> toPollResponse(poll, currentUser))
                .toList();
    }

    @Transactional
    public CommunityBookPollResponseDto createPoll(
            Long communityId,
            CommunityBookPollRequestDto request,
            User currentUser) {

        checkMembership(communityId, currentUser);
        checkPollManager(communityId, currentUser);

        if (!request.getStartsAt().isBefore(request.getEndsAt())) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Oylama bitiş tarihi başlangıç tarihinden sonra olmalıdır."
            );
        }

        if (!request.getEndsAt().isAfter(LocalDateTime.now())) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Oylama bitiş tarihi gelecekte olmalıdır."
            );
        }

        boolean hasOverlappingPoll = pollRepository
                .existsByCommunityIdAndPeriodAndStartsAtLessThanAndEndsAtGreaterThan(
                        communityId,
                        request.getPeriod(),
                        request.getEndsAt(),
                        request.getStartsAt()
                );
        
        if (hasOverlappingPoll) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "Bu tarihler arasında zaten bir oylama bulunuyor."
            );
        }

        CommunityBookPoll poll = CommunityBookPoll.builder()
                .community(findCommunity(communityId))
                .createdBy(currentUser)
                .period(request.getPeriod())
                .startsAt(request.getStartsAt())
                .endsAt(request.getEndsAt())
                .build();

        CommunityBookPoll savedPoll = pollRepository.save(poll);

        List<CommunityPollOption> options = request.getBooks()
                .stream()
                .map(book -> CommunityPollOption.builder()
                        .poll(savedPoll)
                        .title(book.getTitle().trim())
                        .author(book.getAuthor().trim())
                        .build())
                .toList();

        optionRepository.saveAll(options);

        return toPollResponse(savedPoll, currentUser);
    }

    @Transactional
    public CommunityBookPollResponseDto vote(
            Long communityId,
            Long pollId,
            CommunityPollVoteRequestDto request,
            User currentUser) {

        checkMembership(communityId, currentUser);

        CommunityBookPoll poll = pollRepository.findById(pollId)
                .filter(item -> item.getCommunity().getId().equals(communityId))
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Oylama bulunamadı."
                ));

        LocalDateTime now = LocalDateTime.now();

        if (now.isBefore(poll.getStartsAt()) || now.isAfter(poll.getEndsAt())) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Bu oylama şu anda aktif değil."
            );
        }

        CommunityPollOption option = optionRepository
                .findByIdAndPollId(request.getOptionId(), pollId)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Oylama seçeneği bulunamadı."
                ));

        CommunityPollVote vote = voteRepository
                .findByPollIdAndUserId(pollId, currentUser.getId())
                .orElseGet(() -> CommunityPollVote.builder()
                        .poll(poll)
                        .user(currentUser)
                        .build());

        vote.setOption(option);
        voteRepository.save(vote);

        return toPollResponse(poll, currentUser);
    }

    @Transactional(readOnly = true)
    public List<CommunityMessageResponseDto> getMessages(
            Long communityId,
            User currentUser) {

        checkMembership(communityId, currentUser);

        return messageRepository
                .findTop100ByCommunityIdOrderByCreatedAtDesc(communityId)
                .stream()
                .sorted(Comparator.comparing(CommunityMessage::getCreatedAt))
                .map(this::toMessageResponse)
                .toList();
    }

    @Transactional
    public CommunityMessageResponseDto sendMessage(
            Long communityId,
            CommunityMessageRequestDto request,
            User currentUser) {

        checkMembership(communityId, currentUser);

        CommunityMessage message = CommunityMessage.builder()
                .community(findCommunity(communityId))
                .sender(currentUser)
                .content(request.getContent().trim())
                .build();

        return toMessageResponse(messageRepository.save(message));
    }

    @Transactional
    public void appointAdmin(
            Long communityId,
            Long userId,
            User currentUser) {

        checkMembership(communityId, currentUser);

        CommunityMember ownerMembership = findActiveMembership(
                communityId,
                currentUser.getId()
        );

        if (ownerMembership.getRole() != CommunityMemberRole.OWNER) {
            throw new ResponseStatusException(
                    HttpStatus.FORBIDDEN,
                    "Yalnızca topluluk sahibi yönetici atayabilir."
            );
        }

        CommunityMember targetMembership = findActiveMembership(
                communityId,
                userId
        );

        if (targetMembership.getRole() == CommunityMemberRole.OWNER) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Topluluk sahibi yönetici olarak değiştirilemez."
            );
        }

        targetMembership.setRole(CommunityMemberRole.ADMIN);
        communityMemberRepository.save(targetMembership);
    }

    @Transactional
    public void removeAdmin(
            Long communityId,
            Long userId,
            User currentUser) {

        checkMembership(communityId, currentUser);

        CommunityMember ownerMembership = findActiveMembership(
                communityId,
                currentUser.getId()
        );

        if (ownerMembership.getRole() != CommunityMemberRole.OWNER) {
            throw new ResponseStatusException(
                    HttpStatus.FORBIDDEN,
                    "Yalnızca topluluk sahibi yönetici yetkisini kaldırabilir."
            );
        }

        CommunityMember targetMembership = findActiveMembership(
                communityId,
                userId
        );

        if (targetMembership.getRole() != CommunityMemberRole.ADMIN) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Bu üye yönetici değil."
            );
        }

        targetMembership.setRole(CommunityMemberRole.MEMBER);
        communityMemberRepository.save(targetMembership);
    }

    private void checkPollManager(Long communityId, User currentUser) {

        CommunityMember membership = findActiveMembership(
                communityId,
                currentUser.getId()
        );

        if (membership.getRole() != CommunityMemberRole.OWNER
                && membership.getRole() != CommunityMemberRole.ADMIN) {
            throw new ResponseStatusException(
                    HttpStatus.FORBIDDEN,
                    "Oylama oluşturmak için topluluk sahibi veya yöneticisi olmalısınız."
            );
        }
    }

    private CommunityMember findActiveMembership(
            Long communityId,
            Long userId) {

        return communityMemberRepository
                .findByCommunityIdAndUserId(communityId, userId)
                .filter(member -> member.getLeftAt() == null)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Aktif topluluk üyesi bulunamadı."
                ));
    }

    private Community findCommunity(Long communityId) {

        return communityRepository.findByIdAndDeletedAtIsNull(communityId)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Topluluk bulunamadı."
                ));
    }

    private void checkMembership(Long communityId, User currentUser) {

        if (currentUser == null || currentUser.getId() == null) {
            throw new ResponseStatusException(
                    HttpStatus.UNAUTHORIZED,
                    "Bu işlem için giriş yapmalısınız."
            );
        }

        findCommunity(communityId);

        boolean isMember = communityMemberRepository
                .existsByCommunityIdAndUserIdAndLeftAtIsNull(
                        communityId,
                        currentUser.getId()
                );

        if (!isMember) {
            throw new ResponseStatusException(
                    HttpStatus.FORBIDDEN,
                    "Bu işlem için topluluğun üyesi olmalısınız."
            );
        }
    }

    private CommunityBookSuggestionResponseDto toSuggestionResponse(
            CommunityBookSuggestion suggestion) {

        return CommunityBookSuggestionResponseDto.builder()
                .id(suggestion.getId())
                .title(suggestion.getTitle())
                .author(suggestion.getAuthor())
                .coverImageUrl(suggestion.getCoverImageUrl())
                .reason(suggestion.getReason())
                .suggestedById(suggestion.getSuggestedBy().getId())
                .suggestedByName(
                        suggestion.getSuggestedBy().getFirstName()
                                + " "
                                + suggestion.getSuggestedBy().getLastName()
                )
                .createdAt(suggestion.getCreatedAt())
                .build();
    }

    private CommunityBookPollResponseDto toPollResponse(
            CommunityBookPoll poll,
            User currentUser) {

        List<CommunityPollOption> pollOptions =
                optionRepository.findAllByPollIdOrderByCreatedAtAsc(poll.getId());

        Long currentUserVoteId = voteRepository
                .findByPollIdAndUserId(poll.getId(), currentUser.getId())
                .map(vote -> vote.getOption() != null
                        ? vote.getOption().getId()
                        : null)
                .orElse(null);

        List<CommunityPollOptionResponseDto> options = pollOptions
                .stream()
                .map(option -> CommunityPollOptionResponseDto.builder()
                        .optionId(option.getId())
                        .title(option.getTitle())
                        .author(option.getAuthor())
                        .voteCount(voteRepository.countByPollIdAndOptionId(
                                poll.getId(),
                                option.getId()
                        ))
                        .currentUserVote(
                                option.getId().equals(currentUserVoteId)
                        )
                        .build())
                .toList();

        LocalDateTime now = LocalDateTime.now();
        boolean active = !now.isBefore(poll.getStartsAt())
                && !now.isAfter(poll.getEndsAt());

        return CommunityBookPollResponseDto.builder()
                .id(poll.getId())
                .period(poll.getPeriod())
                .startsAt(poll.getStartsAt())
                .endsAt(poll.getEndsAt())
                .createdByName(
                        poll.getCreatedBy().getFirstName()
                                + " "
                                + poll.getCreatedBy().getLastName()
                )
                .active(active)
                .currentUserVoteId(currentUserVoteId)
                .options(options)
                .build();
    }

    private CommunityMessageResponseDto toMessageResponse(
            CommunityMessage message) {

        return CommunityMessageResponseDto.builder()
                .id(message.getId())
                .senderId(message.getSender().getId())
                .senderName(
                        message.getSender().getFirstName()
                                + " "
                                + message.getSender().getLastName()
                )
                .content(message.getContent())
                .createdAt(message.getCreatedAt())
                .build();
    }

    private String clean(String value) {

        if (value == null || value.isBlank()) {
            return null;
        }

        return value.trim();
    }
}
