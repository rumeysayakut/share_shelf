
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

        Community community = findCommunity(communityId);

        CommunityBookSuggestion suggestion = CommunityBookSuggestion.builder()
                .community(community)
                .suggestedBy(currentUser)
                .title(request.getTitle().trim())
                .author(request.getAuthor().trim())
                .coverImageUrl(clean(request.getCoverImageUrl()))
                .reason(clean(request.getReason()))
                .build();

        return toSuggestionResponse(
                suggestionRepository.save(suggestion)
        );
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

        if (request.getStartsAt().isAfter(request.getEndsAt())
                || request.getStartsAt().isEqual(request.getEndsAt())) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Oylama bitiş tarihi başlangıç tarihinden sonra olmalıdır."
            );
        }

        boolean hasSuggestions = !suggestionRepository
                .findAllByCommunityIdOrderByCreatedAtDesc(communityId)
                .isEmpty();

        if (!hasSuggestions) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Oylama başlatmadan önce topluluğa kitap önerilmelidir."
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

        CommunityBookSuggestion suggestion = suggestionRepository
                .findByIdAndCommunityId(
                        request.getSuggestionId(),
                        communityId
                )
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Kitap önerisi bulunamadı."
                ));

        CommunityPollVote vote = voteRepository
                .findByPollIdAndUserId(pollId, currentUser.getId())
                .orElseGet(() -> CommunityPollVote.builder()
                        .poll(poll)
                        .user(currentUser)
                        .build());

        vote.setSuggestion(suggestion);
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

    private CommunityResponseDtoPlaceholder unusedPlaceholder() {
        return null;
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

        List<CommunityBookSuggestion> suggestions =
                suggestionRepository
                        .findAllByCommunityIdOrderByCreatedAtDesc(
                                poll.getCommunity().getId()
                        );

        List<CommunityPollOptionResponseDto> options = suggestions
                .stream()
                .map(suggestion -> CommunityPollOptionResponseDto.builder()
                        .suggestionId(suggestion.getId())
                        .title(suggestion.getTitle())
                        .author(suggestion.getAuthor())
                        .coverImageUrl(suggestion.getCoverImageUrl())
                        .suggestedByName(
                                suggestion.getSuggestedBy().getFirstName()
                                        + " "
                                        + suggestion.getSuggestedBy().getLastName()
                        )
                        .voteCount(voteRepository.countByPollIdAndSuggestionId(
                                poll.getId(),
                                suggestion.getId()
                        ))
                        .currentUserVote(
                                voteRepository.findByPollIdAndUserId(
                                        poll.getId(),
                                        currentUser.getId()
                                ).map(vote -> vote.getSuggestion().getId()
                                        .equals(suggestion.getId()))
                                        .orElse(false)
                        )
                        .build())
                .toList();

        Long currentUserVoteId = voteRepository
                .findByPollIdAndUserId(poll.getId(), currentUser.getId())
                .map(vote -> vote.getSuggestion().getId())
                .orElse(null);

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
