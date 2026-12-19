
package com.shareshelf.service;

import com.shareshelf.entity.PremiumCollection;
import com.shareshelf.repository.PremiumCollectionRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
@RequiredArgsConstructor
public class PremiumCollectionService {

    private final PremiumCollectionRepository premiumCollectionRepository;

    public List<PremiumCollection> getActiveCollections() {
        return premiumCollectionRepository.findAllByActiveTrue();
    }

    public PremiumCollection getCollectionById(Long id) {
        return premiumCollectionRepository.findById(id)
                .filter(PremiumCollection::isActive)
                .orElseThrow(() -> new RuntimeException("Koleksiyon bulunamadı."));
    }
}
