
package com.shareshelf.controller;

import com.shareshelf.dto.request.BookReviewRequestDto;
import com.shareshelf.dto.response.BookReviewResponseDto;
import com.shareshelf.entity.User;
import com.shareshelf.service.BookReviewService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/book-reviews")
@RequiredArgsConstructor
public class BookReviewController {

    private final BookReviewService bookReviewService;

    @GetMapping("/book/{bookId}")
    public ResponseEntity<List<BookReviewResponseDto>> getBookReviews(
            @PathVariable Long bookId) {

        return ResponseEntity.ok(
                bookReviewService.getBookReviews(bookId)
        );
    }

    @GetMapping("/book/{bookId}/rating")
    public ResponseEntity<Map<String, Object>> getBookRating(
            @PathVariable Long bookId) {

        Map<String, Object> result = new HashMap<>();
        result.put("averageRating", bookReviewService.getAverageRating(bookId));
        result.put("reviewCount", bookReviewService.getReviewCount(bookId));

        return ResponseEntity.ok(result);
    }

    @PostMapping
    public ResponseEntity<BookReviewResponseDto> createReview(
            @Valid @RequestBody BookReviewRequestDto request,
            @AuthenticationPrincipal User currentUser) {

        return ResponseEntity.status(HttpStatus.CREATED)
                .body(bookReviewService.createReview(request, currentUser));
    }

    @PutMapping("/{reviewId}")
    public ResponseEntity<BookReviewResponseDto> updateReview(
            @PathVariable Long reviewId,
            @Valid @RequestBody BookReviewRequestDto request,
            @AuthenticationPrincipal User currentUser) {

        return ResponseEntity.ok(
                bookReviewService.updateReview(reviewId, request, currentUser)
        );
    }

    @DeleteMapping("/{reviewId}")
    public ResponseEntity<Void> deleteReview(
            @PathVariable Long reviewId,
            @AuthenticationPrincipal User currentUser) {

        bookReviewService.deleteReview(reviewId, currentUser);
        return ResponseEntity.noContent().build();
    }
}
