package com.shareshelf.controller;

import com.shareshelf.dto.request.BookShareRequestDto;
import com.shareshelf.dto.response.BookShareResponseDto;
import com.shareshelf.entity.User;
import com.shareshelf.service.BookShareService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/book-shares")
@RequiredArgsConstructor
public class BookShareApiController {

    private final BookShareService bookShareService;

    @GetMapping
    public ResponseEntity<List<BookShareResponseDto>> getActiveShares() {
        return ResponseEntity.ok(bookShareService.getActiveShares());
    }

    @GetMapping("/mine")
    public ResponseEntity<List<BookShareResponseDto>> getMyShares(
            @AuthenticationPrincipal User currentUser) {
        return ResponseEntity.ok(
                bookShareService.getActiveSharesByUserId(currentUser.getId())
        );
    }

    @PostMapping
    public ResponseEntity<BookShareResponseDto> createShare(
            @Valid @RequestBody BookShareRequestDto request,
            @AuthenticationPrincipal User currentUser) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(bookShareService.createShare(request, currentUser));
    }

    @PostMapping("/{shareId}/close")
    public ResponseEntity<Void> closeShare(
            @PathVariable Long shareId,
            @AuthenticationPrincipal User currentUser) {
        bookShareService.closeShare(shareId, currentUser);
        return ResponseEntity.noContent().build();
    }
}
