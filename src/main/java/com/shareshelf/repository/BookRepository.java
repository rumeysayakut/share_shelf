
package com.shareshelf.repository;

import com.shareshelf.entity.Book;
import com.shareshelf.entity.BookShareStatus;
import com.shareshelf.entity.ShareType;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;
import java.util.Optional;

public interface BookRepository extends JpaRepository<Book, Long> {

    boolean existsByIsbn(String isbn);

    boolean existsByTitleIgnoreCaseAndAuthorIgnoreCase(
            String title,
            String author
    );

    boolean existsByTitleIgnoreCaseAndAuthorIgnoreCaseAndIdNot(
            String title,
            String author,
            Long id
    );

    boolean existsByIsbnAndIdNot(String isbn, Long id);

    boolean existsByIsbnAndDeletedAtIsNull(String isbn);

    boolean existsByTitleIgnoreCaseAndAuthorIgnoreCaseAndDeletedAtIsNull(
            String title,
            String author
    );

    boolean existsByTitleIgnoreCaseAndAuthorIgnoreCaseAndIdNotAndDeletedAtIsNull(
            String title,
            String author,
            Long id
    );

    boolean existsByIsbnAndIdNotAndDeletedAtIsNull(String isbn, Long id);

    Optional<Book> findByIdAndCreatedBy_IdAndDeletedAtIsNull(
            Long id,
            Long userId
    );

    @Query("""
            SELECT DISTINCT b
            FROM Book b
            JOIN BookShare s ON s.book = b
            WHERE s.status = :status
            AND s.shareType = :shareType
            AND b.deletedAt IS NULL
            ORDER BY b.createdAt DESC
            """)
    List<Book> findBooksWithActiveShares(
            @Param("status") BookShareStatus status,
            @Param("shareType") ShareType shareType
    );
}
