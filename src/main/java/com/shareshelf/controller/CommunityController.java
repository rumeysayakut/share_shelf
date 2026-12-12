
package com.shareshelf.controller;

import com.shareshelf.dto.request.CommunityRequestDto;
import com.shareshelf.dto.response.CommunityJoinRequestResponseDto;
import com.shareshelf.dto.response.CommunityMemberResponseDto;
import com.shareshelf.dto.response.CommunityResponseDto;
import com.shareshelf.entity.User;
import com.shareshelf.service.CommunityMembershipService;
import com.shareshelf.service.CommunityService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/communities")
@RequiredArgsConstructor
public class CommunityController {

    private final CommunityService communityService;
    private final CommunityMembershipService membershipService;

    @PostMapping
    public ResponseEntity<CommunityResponseDto> createCommunity(
            @Valid @RequestBody CommunityRequestDto request,
            @AuthenticationPrincipal User currentUser
    ) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(communityService.createCommunity(request, currentUser));
    }

    @GetMapping
    public ResponseEntity<List<CommunityResponseDto>> getPublicCommunities(
            @AuthenticationPrincipal User currentUser
    ) {
        return ResponseEntity.ok(
                communityService.getPublicCommunities(currentUser)
        );
    }

    @GetMapping("/{communityId}")
    public ResponseEntity<CommunityResponseDto> getCommunityById(
            @PathVariable Long communityId,
            @AuthenticationPrincipal User currentUser
    ) {
        return ResponseEntity.ok(
                communityService.getCommunityById(communityId, currentUser)
        );
    }

    @PutMapping("/{communityId}")
    public ResponseEntity<CommunityResponseDto> updateCommunity(
            @PathVariable Long communityId,
            @Valid @RequestBody CommunityRequestDto request,
            @AuthenticationPrincipal User currentUser
    ) {
        return ResponseEntity.ok(
                communityService.updateCommunity(
                        communityId,
                        request,
                        currentUser
                )
        );
    }

    @DeleteMapping("/{communityId}")
    public ResponseEntity<Void> deleteCommunity(
            @PathVariable Long communityId,
            @AuthenticationPrincipal User currentUser
    ) {
        communityService.deleteCommunity(communityId, currentUser);
        return ResponseEntity.noContent().build();
    }

    @PostMapping("/{communityId}/join")
    public ResponseEntity<CommunityResponseDto> joinCommunity(
            @PathVariable Long communityId,
            @AuthenticationPrincipal User currentUser
    ) {
        return ResponseEntity.ok(
                communityService.joinCommunity(communityId, currentUser)
        );
    }

    @DeleteMapping("/{communityId}/leave")
    public ResponseEntity<Void> leaveCommunity(
            @PathVariable Long communityId,
            @AuthenticationPrincipal User currentUser
    ) {
        communityService.leaveCommunity(communityId, currentUser);
        return ResponseEntity.noContent().build();
    }

    @PostMapping("/{communityId}/join-requests")
    public ResponseEntity<CommunityJoinRequestResponseDto> sendJoinRequest(
            @PathVariable Long communityId,
            @AuthenticationPrincipal User currentUser
    ) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(membershipService.sendJoinRequest(communityId, currentUser));
    }

    @GetMapping("/{communityId}/join-requests")
    public ResponseEntity<List<CommunityJoinRequestResponseDto>> getPendingRequests(
            @PathVariable Long communityId,
            @AuthenticationPrincipal User currentUser
    ) {
        return ResponseEntity.ok(
                membershipService.getPendingRequests(communityId, currentUser)
        );
    }

    @PostMapping("/{communityId}/join-requests/{requestId}/approve")
    public ResponseEntity<Void> approveJoinRequest(
            @PathVariable Long communityId,
            @PathVariable Long requestId,
            @AuthenticationPrincipal User currentUser
    ) {
        membershipService.approveJoinRequest(
                communityId,
                requestId,
                currentUser
        );

        return ResponseEntity.noContent().build();
    }

    @PostMapping("/{communityId}/join-requests/{requestId}/reject")
    public ResponseEntity<Void> rejectJoinRequest(
            @PathVariable Long communityId,
            @PathVariable Long requestId,
            @AuthenticationPrincipal User currentUser
    ) {
        membershipService.rejectJoinRequest(
                communityId,
                requestId,
                currentUser
        );

        return ResponseEntity.noContent().build();
    }

    @GetMapping("/{communityId}/members")
    public ResponseEntity<List<CommunityMemberResponseDto>> getMembers(
            @PathVariable Long communityId,
            @AuthenticationPrincipal User currentUser
    ) {
        return ResponseEntity.ok(
                membershipService.getMembers(communityId, currentUser)
        );
    }
}
