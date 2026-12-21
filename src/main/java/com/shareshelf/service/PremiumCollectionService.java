
package com.shareshelf.service;

import com.shareshelf.entity.PaymentStatus;
import com.shareshelf.entity.PremiumCollection;
import com.shareshelf.entity.User;
import com.shareshelf.repository.PaymentRepository;
import com.shareshelf.repository.PremiumCollectionRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
@RequiredArgsConstructor
public class PremiumCollectionService {

    private final PremiumCollectionRepository premiumCollectionRepository;
    private final PaymentRepository paymentRepository;

    public List<PremiumCollection> getActiveCollections() {
        return premiumCollectionRepository.findAllByActiveTrue();
    }

    public PremiumCollection getCollectionById(Long id) {
        return premiumCollectionRepository.findById(id)
                .filter(PremiumCollection::isActive)
                .orElseThrow(() -> new RuntimeException("Koleksiyon bulunamadı."));
    }

    public boolean hasPurchased(User user, PremiumCollection collection) {
        if (user == null) {
            return false;
        }

        return paymentRepository.existsByUser_IdAndCollectionNameAndStatus(
                user.getId(),
                collection.getName(),
                PaymentStatus.SUCCESS
        );
    }
}
