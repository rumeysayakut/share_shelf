
package com.shareshelf.service;

import com.shareshelf.dto.request.CommunityRequestDto;
import com.shareshelf.dto.response.CommunityResponseDto;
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
public class CommunityService {

    private final CommunityRepository communityRepository;
    private final CommunityMemberRepository communityMemberRepository;
    private final CommunityJoinRequestRepository joinRequestRepository;

    @Transactional
    public CommunityResponseDto createCommunity(
            CommunityRequestDto request,
            User currentUser
    ) {
        checkAuthenticatedUser(currentUser);

        Community community = Community.builder()
                .name(request.getName())
                .description(request.getDescription())
                .coverImageUrl(request.getCoverImageUrl())
                .visibility(request.getVisibility())
                .createdBy(currentUser)
                .build();

        Community savedCommunity = communityRepository.save(community);

        CommunityMember owner = CommunityMember.builder()
                .community(savedCommunity)
                .user(currentUser)
                .role(CommunityMemberRole.OWNER)
                .build();

        communityMemberRepository.save(owner);

        return toResponseDto(savedCommunity, currentUser);
    }

    @Transactional(readOnly = true)
    public List<CommunityResponseDto> getPublicCommunities(User currentUser) {
        return communityRepository
                .findAllByDeletedAtIsNullOrderByCreatedAtDesc()
                .stream()
                .map(community -> toResponseDto(community, currentUser))
                .toList();
    }

    @Transactional(readOnly = true)
    public CommunityResponseDto getCommunityById(
            Long communityId,
            User currentUser
    ) {
        Community community = findActiveCommunity(communityId);
        return toResponseDto(community, currentUser);
    }

    @Transactional
    public CommunityResponseDto updateCommunity(
            Long communityId,
            CommunityRequestDto request,
            User currentUser
    ) {
        checkAuthenticatedUser(currentUser);

        Community community = findActiveCommunity(communityId);
        checkOwner(community, currentUser);

        community.setName(request.getName());
        community.setDescription(request.getDescription());
        community.setCoverImageUrl(request.getCoverImageUrl());
        community.setVisibility(request.getVisibility());

        Community updatedCommunity = communityRepository.save(community);

        return toResponseDto(updatedCommunity, currentUser);
    }

    @Transactional
    public void deleteCommunity(Long communityId, User currentUser) {
        checkAuthenticatedUser(currentUser);

        Community community = findActiveCommunity(communityId);
        checkOwner(community, currentUser);

        community.setDeletedAt(LocalDateTime.now());
        communityRepository.save(community);
    }

    @Transactional
    public CommunityResponseDto joinCommunity(
            Long communityId,
            User currentUser
    ) {
        checkAuthenticatedUser(currentUser);

        Community community = findActiveCommunity(communityId);

        if (community.getVisibility() == CommunityVisibility.PRIVATE) {
            throw new ResponseStatusException(
                    HttpStatus.FORBIDDEN,
                    "Özel topluluklara doğrudan katılamazsınız. Katılım isteği göndermelisiniz."
            );
        }

        CommunityMember membership = communityMemberRepository
                .findByCommunityIdAndUserId(communityId, currentUser.getId())
                .orElse(null);

        if (membership != null && membership.getLeftAt() == null) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "Bu topluluğun zaten üyesisiniz."
            );
        }

        if (membership == null) {
            membership = CommunityMember.builder()
                    .community(community)
                    .user(currentUser)
                    .role(CommunityMemberRole.MEMBER)
                    .build();
        } else {
            membership.setLeftAt(null);
            membership.setJoinedAt(LocalDateTime.now());
            membership.setRole(CommunityMemberRole.MEMBER);
        }

        communityMemberRepository.save(membership);

        return toResponseDto(community, currentUser);
    }

    @Transactional
    public void leaveCommunity(Long communityId, User currentUser) {
        checkAuthenticatedUser(currentUser);

        findActiveCommunity(communityId);

        CommunityMember membership = communityMemberRepository
                .findByCommunityIdAndUserId(communityId, currentUser.getId())
                .filter(member -> member.getLeftAt() == null)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Bu topluluğun aktif üyesi değilsiniz."
                ));

        if (membership.getRole() == CommunityMemberRole.OWNER) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Topluluk sahibi topluluktan ayrılamaz. Önce topluluğu silmeli veya sahipliği devretmelidir."
            );
        }

        membership.setLeftAt(LocalDateTime.now());
        communityMemberRepository.save(membership);
    }

    private Community findActiveCommunity(Long communityId) {
        return communityRepository.findByIdAndDeletedAtIsNull(communityId)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Topluluk bulunamadı."
                ));
    }

    private void checkOwner(Community community, User currentUser) {
        if (!community.getCreatedBy().getId().equals(currentUser.getId())) {
            throw new ResponseStatusException(
                    HttpStatus.FORBIDDEN,
                    "Bu işlem için topluluk sahibi olmalısınız."
            );
        }
    }

    private void checkAuthenticatedUser(User currentUser) {
        if (currentUser == null || currentUser.getId() == null) {
            throw new ResponseStatusException(
                    HttpStatus.UNAUTHORIZED,
                    "Bu işlem için giriş yapmalısınız."
            );
        }
    }

    private CommunityResponseDto toResponseDto(
            Community community,
            User currentUser
    ) {
        long memberCount = communityMemberRepository
                .countByCommunityIdAndLeftAtIsNull(community.getId());

        CommunityMember currentMembership = null;

        if (currentUser != null && currentUser.getId() != null) {
            currentMembership = communityMemberRepository
                    .findByCommunityIdAndUserId(
                            community.getId(),
                            currentUser.getId()
                    )
                    .filter(member -> member.getLeftAt() == null)
                    .orElse(null);
        }

        boolean isMember = currentMembership != null;

        CommunityJoinRequestStatus joinRequestStatus = null;

        if (currentUser != null && currentUser.getId() != null && !isMember) {
            joinRequestStatus = joinRequestRepository
                    .findByCommunityIdAndUserId(
                            community.getId(),
                            currentUser.getId()
                    )
                    .map(CommunityJoinRequest::getStatus)
                    .orElse(null);
        }

        return CommunityResponseDto.builder()
                .id(community.getId())
                .name(community.getName())
                .description(community.getDescription())
                .coverImageUrl(community.getCoverImageUrl())
                .visibility(community.getVisibility())
                .creatorId(community.getCreatedBy().getId())
                .creatorName(
                        community.getCreatedBy().getFirstName()
                                + " "
                                + community.getCreatedBy().getLastName()
                )
                .memberCount(memberCount)
                .currentUserMember(isMember)
                .currentUserRole(
                        currentMembership != null
                                ? currentMembership.getRole()
                                : null
                )
                .currentUserJoinRequestStatus(joinRequestStatus)
                .createdAt(community.getCreatedAt())
                .updatedAt(community.getUpdatedAt())
                .build();
    }
}
