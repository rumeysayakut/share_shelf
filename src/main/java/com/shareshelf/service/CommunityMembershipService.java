
package com.shareshelf.service;

import com.shareshelf.dto.response.CommunityJoinRequestResponseDto;
import com.shareshelf.dto.response.CommunityMemberResponseDto;
import com.shareshelf.entity.*;
import com.shareshelf.repository.CommunityJoinRequestRepository;
import com.shareshelf.repository.CommunityMemberRepository;
import com.shareshelf.repository.CommunityRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.time.LocalDateTime;
import java.util.List;

@Service
@RequiredArgsConstructor
public class CommunityMembershipService {

    private final CommunityRepository communityRepository;
    private final CommunityMemberRepository memberRepository;
    private final CommunityJoinRequestRepository joinRequestRepository;

    @Transactional
    public CommunityJoinRequestResponseDto sendJoinRequest(
            Long communityId,
            User currentUser
    ) {
        checkAuthenticated(currentUser);

        Community community = findCommunity(communityId);

        if (community.getVisibility() != CommunityVisibility.PRIVATE) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Herkese açık topluluklara doğrudan katılabilirsiniz."
            );
        }

        if (memberRepository.existsByCommunityIdAndUserIdAndLeftAtIsNull(
                communityId,
                currentUser.getId()
        )) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "Bu topluluğun zaten üyesisiniz."
            );
        }

        CommunityJoinRequest request = joinRequestRepository
                .findByCommunityIdAndUserId(communityId, currentUser.getId())
                .orElse(null);

        if (request != null
                && request.getStatus() == CommunityJoinRequestStatus.PENDING) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "Bu topluluk için zaten bekleyen bir katılım isteğiniz var."
            );
        }

        if (request == null) {
            request = CommunityJoinRequest.builder()
                    .community(community)
                    .user(currentUser)
                    .status(CommunityJoinRequestStatus.PENDING)
                    .build();
        } else {
            request.setStatus(CommunityJoinRequestStatus.PENDING);
            request.setRequestedAt(LocalDateTime.now());
            request.setReviewedAt(null);
            request.setReviewedBy(null);
        }

        return toJoinRequestResponse(joinRequestRepository.save(request));
    }

    @Transactional(readOnly = true)
    public List<CommunityJoinRequestResponseDto> getPendingRequests(
            Long communityId,
            User currentUser
    ) {
        checkManager(communityId, currentUser);

        return joinRequestRepository
                .findAllByCommunityIdAndStatusOrderByRequestedAtDesc(
                        communityId,
                        CommunityJoinRequestStatus.PENDING
                )
                .stream()
                .map(this::toJoinRequestResponse)
                .toList();
    }

    @Transactional
    public void approveJoinRequest(
            Long communityId,
            Long requestId,
            User currentUser
    ) {
        checkManager(communityId, currentUser);

        CommunityJoinRequest request = findPendingRequest(
                communityId,
                requestId
        );

        CommunityMember membership = memberRepository
                .findByCommunityIdAndUserId(
                        communityId,
                        request.getUser().getId()
                )
                .orElse(null);

        if (membership == null) {
            membership = CommunityMember.builder()
                    .community(request.getCommunity())
                    .user(request.getUser())
                    .role(CommunityMemberRole.MEMBER)
                    .build();
        } else {
            membership.setLeftAt(null);
            membership.setJoinedAt(LocalDateTime.now());
            membership.setRole(CommunityMemberRole.MEMBER);
        }

        memberRepository.save(membership);

        request.setStatus(CommunityJoinRequestStatus.APPROVED);
        request.setReviewedAt(LocalDateTime.now());
        request.setReviewedBy(currentUser);

        joinRequestRepository.save(request);
    }

    @Transactional
    public void rejectJoinRequest(
            Long communityId,
            Long requestId,
            User currentUser
    ) {
        checkManager(communityId, currentUser);

        CommunityJoinRequest request = findPendingRequest(
                communityId,
                requestId
        );

        request.setStatus(CommunityJoinRequestStatus.REJECTED);
        request.setReviewedAt(LocalDateTime.now());
        request.setReviewedBy(currentUser);

        joinRequestRepository.save(request);
    }

    @Transactional(readOnly = true)
    public List<CommunityMemberResponseDto> getMembers(
            Long communityId,
            User currentUser
    ) {
        checkMembership(communityId, currentUser);

        return memberRepository
                .findAllByCommunityIdAndLeftAtIsNullOrderByJoinedAtAsc(
                        communityId
                )
                .stream()
                .map(member -> CommunityMemberResponseDto.builder()
                        .userId(member.getUser().getId())
                        .firstName(member.getUser().getFirstName())
                        .lastName(member.getUser().getLastName())
                        .role(member.getRole())
                        .joinedAt(member.getJoinedAt())
                        .build())
                .toList();
    }

    private CommunityJoinRequest findPendingRequest(
            Long communityId,
            Long requestId
    ) {
        return joinRequestRepository.findById(requestId)
                .filter(request -> request.getCommunity().getId().equals(communityId))
                .filter(request -> request.getStatus() == CommunityJoinRequestStatus.PENDING)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Bekleyen katılım isteği bulunamadı."
                ));
    }

    private Community findCommunity(Long communityId) {
        return communityRepository.findByIdAndDeletedAtIsNull(communityId)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Topluluk bulunamadı."
                ));
    }

    private void checkManager(Long communityId, User currentUser) {
        checkAuthenticated(currentUser);
        findCommunity(communityId);

        CommunityMember membership = findActiveMembership(
                communityId,
                currentUser.getId()
        );

        if (membership.getRole() != CommunityMemberRole.OWNER
                && membership.getRole() != CommunityMemberRole.ADMIN) {
            throw new ResponseStatusException(
                    HttpStatus.FORBIDDEN,
                    "Bu işlem için topluluk sahibi veya yöneticisi olmalısınız."
            );
        }
    }

    private void checkMembership(Long communityId, User currentUser) {
        checkAuthenticated(currentUser);
        findCommunity(communityId);
        findActiveMembership(communityId, currentUser.getId());
    }

    private CommunityMember findActiveMembership(
            Long communityId,
            Long userId
    ) {
        return memberRepository.findByCommunityIdAndUserId(communityId, userId)
                .filter(member -> member.getLeftAt() == null)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.FORBIDDEN,
                        "Bu işlem için topluluğun üyesi olmalısınız."
                ));
    }

    private void checkAuthenticated(User currentUser) {
        if (currentUser == null || currentUser.getId() == null) {
            throw new ResponseStatusException(
                    HttpStatus.UNAUTHORIZED,
                    "Bu işlem için giriş yapmalısınız."
            );
        }
    }

    private CommunityJoinRequestResponseDto toJoinRequestResponse(
            CommunityJoinRequest request
    ) {
        return CommunityJoinRequestResponseDto.builder()
                .id(request.getId())
                .userId(request.getUser().getId())
                .firstName(request.getUser().getFirstName())
                .lastName(request.getUser().getLastName())
                .status(request.getStatus())
                .requestedAt(request.getRequestedAt())
                .build();
    }
}
