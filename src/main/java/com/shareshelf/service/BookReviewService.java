
package com.shareshelf.service;

import com.shareshelf.dto.request.BookReviewRequestDto;
import com.shareshelf.dto.response.BookReviewResponseDto;
import com.shareshelf.entity.Book;
import com.shareshelf.entity.BookReview;
import com.shareshelf.entity.User;
import com.shareshelf.mapper.BookReviewMapper;
import com.shareshelf.repository.BookRepository;
import com.shareshelf.repository.BookReviewRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;

@Service
@RequiredArgsConstructor
public class BookReviewService {

    private final BookReviewRepository bookReviewRepository;
    private final BookRepository bookRepository;
    private final BookReviewMapper bookReviewMapper;

    @Transactional(readOnly = true)
    public List<BookReviewResponseDto> getBookReviews(Long bookId) {
        findActiveBook(bookId);

        return bookReviewRepository
                .findAllByBookIdOrderByCreatedAtDesc(bookId)
                .stream()
                .map(bookReviewMapper::toResponseDto)
                .toList();
    }

    @Transactional(readOnly = true)
    public Double getAverageRating(Long bookId) {
        findActiveBook(bookId);

        Double average = bookReviewRepository.findAverageRatingByBookId(bookId);
        return average == null ? 0.0 : average;
    }

    @Transactional(readOnly = true)
    public long getReviewCount(Long bookId) {
        findActiveBook(bookId);
        return bookReviewRepository.countByBookId(bookId);
    }

    @Transactional
    public BookReviewResponseDto createReview(
            BookReviewRequestDto request,
            User currentUser) {

        checkAuthenticatedUser(currentUser);

        Book book = findActiveBook(request.getBookId());

        if (bookReviewRepository.existsByBookIdAndUserId(
                book.getId(), currentUser.getId())) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "Bu kitap için zaten bir değerlendirme yazmışsınız."
            );
        }

        BookReview review = bookReviewMapper.toEntity(request);
        review.setBook(book);
        review.setUser(currentUser);

        return bookReviewMapper.toResponseDto(
                bookReviewRepository.save(review)
        );
    }

    @Transactional
    public BookReviewResponseDto updateReview(
            Long reviewId,
            BookReviewRequestDto request,
            User currentUser) {

        checkAuthenticatedUser(currentUser);

        BookReview review = bookReviewRepository
                .findByIdAndUserId(reviewId, currentUser.getId())
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Değerlendirme bulunamadı veya bu işlem için yetkiniz yok."
                ));

        if (request.getRating() == null
                || request.getRating() < 1
                || request.getRating() > 5) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Puan 1 ile 5 arasında olmalıdır."
            );
        }

        review.setRating(request.getRating());
        review.setComment(request.getComment());

        return bookReviewMapper.toResponseDto(
                bookReviewRepository.save(review)
        );
    }

    @Transactional
    public void deleteReview(Long reviewId, User currentUser) {
        checkAuthenticatedUser(currentUser);

        BookReview review = bookReviewRepository
                .findByIdAndUserId(reviewId, currentUser.getId())
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Değerlendirme bulunamadı veya bu işlem için yetkiniz yok."
                ));

        bookReviewRepository.delete(review);
    }

    private Book findActiveBook(Long bookId) {
        return bookRepository.findById(bookId)
                .filter(book -> book.getDeletedAt() == null)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Kitap bulunamadı."
                ));
    }

    private void checkAuthenticatedUser(User currentUser) {
        if (currentUser == null || currentUser.getId() == null) {
            throw new ResponseStatusException(
                    HttpStatus.UNAUTHORIZED,
                    "Bu işlem için giriş yapmalısınız."
            );
        }
    }
}
