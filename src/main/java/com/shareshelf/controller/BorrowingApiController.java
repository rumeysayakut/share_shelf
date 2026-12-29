package com.shareshelf.controller;

import com.shareshelf.dto.response.BorrowingResponseDto;
import com.shareshelf.entity.User;
import com.shareshelf.service.BorrowingService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/borrowings")
@RequiredArgsConstructor
public class BorrowingApiController {

    private final BorrowingService borrowingService;

    @GetMapping("/incoming")
    public ResponseEntity<List<BorrowingResponseDto>> getIncoming(
            @AuthenticationPrincipal User currentUser) {
        return ResponseEntity.ok(borrowingService.getIncomingRequests(currentUser));
    }

    @GetMapping("/sent")
    public ResponseEntity<List<BorrowingResponseDto>> getSent(
            @AuthenticationPrincipal User currentUser) {
        return ResponseEntity.ok(borrowingService.getMyRequests(currentUser));
    }

    @GetMapping("/operations")
    public ResponseEntity<List<BorrowingResponseDto>> getOperations(
            @AuthenticationPrincipal User currentUser) {
        return ResponseEntity.ok(borrowingService.getBorrowingOperations(currentUser));
    }

    @PostMapping("/shares/{shareId}/request")
    public ResponseEntity<BorrowingResponseDto> createRequest(
            @PathVariable Long shareId,
            @AuthenticationPrincipal User currentUser) {
        return ResponseEntity.ok(borrowingService.createRequest(shareId, currentUser));
    }

    @PostMapping("/{borrowingId}/accept")
    public ResponseEntity<BorrowingResponseDto> accept(
            @PathVariable Long borrowingId,
            @AuthenticationPrincipal User currentUser) {
        return ResponseEntity.ok(borrowingService.acceptRequest(borrowingId, currentUser));
    }

    @PostMapping("/{borrowingId}/reject")
    public ResponseEntity<BorrowingResponseDto> reject(
            @PathVariable Long borrowingId,
            @AuthenticationPrincipal User currentUser) {
        return ResponseEntity.ok(borrowingService.rejectRequest(borrowingId, currentUser));
    }

    @PostMapping("/{borrowingId}/confirm-handover")
    public ResponseEntity<BorrowingResponseDto> confirmHandover(
            @PathVariable Long borrowingId,
            @AuthenticationPrincipal User currentUser) {
        return ResponseEntity.ok(borrowingService.confirmHandover(borrowingId, currentUser));
    }

    @PostMapping("/{borrowingId}/request-return")
    public ResponseEntity<BorrowingResponseDto> requestReturn(
            @PathVariable Long borrowingId,
            @AuthenticationPrincipal User currentUser) {
        return ResponseEntity.ok(borrowingService.requestReturn(borrowingId, currentUser));
    }

    @PostMapping("/{borrowingId}/confirm-return")
    public ResponseEntity<BorrowingResponseDto> confirmReturn(
            @PathVariable Long borrowingId,
            @AuthenticationPrincipal User currentUser) {
        return ResponseEntity.ok(borrowingService.confirmReturn(borrowingId, currentUser));
    }

    @PostMapping("/{borrowingId}/cancel")
    public ResponseEntity<BorrowingResponseDto> cancel(
            @PathVariable Long borrowingId,
            @AuthenticationPrincipal User currentUser) {
        return ResponseEntity.ok(borrowingService.cancelAcceptedRequest(borrowingId, currentUser));
    }

    @DeleteMapping("/{borrowingId}")
    public ResponseEntity<Void> hide(
            @PathVariable Long borrowingId,
            @AuthenticationPrincipal User currentUser) {
        borrowingService.hideRequest(borrowingId, currentUser);
        return ResponseEntity.noContent().build();
    }
}
