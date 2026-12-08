
package com.shareshelf.controller;

import com.shareshelf.dto.request.*;
import com.shareshelf.dto.response.*;
import com.shareshelf.entity.User;
import com.shareshelf.service.CommunityActivityService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/communities/{communityId}")
@RequiredArgsConstructor
public class CommunityActivityController {

    private final CommunityActivityService activityService;

    @GetMapping("/suggestions")
    public ResponseEntity<List<CommunityBookSuggestionResponseDto>> getSuggestions(
            @PathVariable Long communityId,
            @AuthenticationPrincipal User currentUser) {

        return ResponseEntity.ok(
                activityService.getSuggestions(communityId, currentUser)
        );
    }

    @PostMapping("/suggestions")
    public ResponseEntity<CommunityBookSuggestionResponseDto> createSuggestion(
            @PathVariable Long communityId,
            @Valid @RequestBody CommunityBookSuggestionRequestDto request,
            @AuthenticationPrincipal User currentUser) {

        return ResponseEntity.status(HttpStatus.CREATED).body(
                activityService.createSuggestion(
                        communityId,
                        request,
                        currentUser
                )
        );
    }

    @GetMapping("/polls")
    public ResponseEntity<List<CommunityBookPollResponseDto>> getPolls(
            @PathVariable Long communityId,
            @AuthenticationPrincipal User currentUser) {

        return ResponseEntity.ok(
                activityService.getPolls(communityId, currentUser)
        );
    }

    @PostMapping("/polls")
    public ResponseEntity<CommunityBookPollResponseDto> createPoll(
            @PathVariable Long communityId,
            @Valid @RequestBody CommunityBookPollRequestDto request,
            @AuthenticationPrincipal User currentUser) {

        return ResponseEntity.status(HttpStatus.CREATED).body(
                activityService.createPoll(
                        communityId,
                        request,
                        currentUser
                )
        );
    }

    @PostMapping("/polls/{pollId}/votes")
    public ResponseEntity<CommunityBookPollResponseDto> vote(
            @PathVariable Long communityId,
            @PathVariable Long pollId,
            @Valid @RequestBody CommunityPollVoteRequestDto request,
            @AuthenticationPrincipal User currentUser) {

        return ResponseEntity.ok(
                activityService.vote(
                        communityId,
                        pollId,
                        request,
                        currentUser
                )
        );
    }

    @GetMapping("/messages")
    public ResponseEntity<List<CommunityMessageResponseDto>> getMessages(
            @PathVariable Long communityId,
            @AuthenticationPrincipal User currentUser) {

        return ResponseEntity.ok(
                activityService.getMessages(communityId, currentUser)
        );
    }

    @PostMapping("/messages")
    public ResponseEntity<CommunityMessageResponseDto> sendMessage(
            @PathVariable Long communityId,
            @Valid @RequestBody CommunityMessageRequestDto request,
            @AuthenticationPrincipal User currentUser) {

        return ResponseEntity.status(HttpStatus.CREATED).body(
                activityService.sendMessage(
                        communityId,
                        request,
                        currentUser
                )
        );
    }
}
