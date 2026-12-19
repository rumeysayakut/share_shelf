
package com.shareshelf.repository;

import com.shareshelf.entity.Payment;
import com.shareshelf.entity.PaymentStatus;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface PaymentRepository extends JpaRepository<Payment, Long> {

    Optional<Payment> findByIyzicoToken(String iyzicoToken);

    List<Payment> findAllByUser_IdOrderByCreatedAtDesc(Long userId);

    boolean existsByUser_IdAndCollectionNameAndStatus(
            Long userId,
            String collectionName,
            PaymentStatus status
    );
}
