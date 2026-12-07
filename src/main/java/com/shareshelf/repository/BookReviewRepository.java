
package com.shareshelf.repository;

import com.shareshelf.entity.BookReview;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;
import java.util.Optional;

public interface BookReviewRepository extends JpaRepository<BookReview, Long> {

    List<BookReview> findAllByBookIdOrderByCreatedAtDesc(Long bookId);

    Optional<BookReview> findByBookIdAndUserId(Long bookId, Long userId);

    Optional<BookReview> findByIdAndUserId(Long id, Long userId);

    boolean existsByBookIdAndUserId(Long bookId, Long userId);

    @Query("SELECT AVG(r.rating) FROM BookReview r WHERE r.book.id = :bookId")
    Double findAverageRatingByBookId(@Param("bookId") Long bookId);

    long countByBookId(Long bookId);
}
