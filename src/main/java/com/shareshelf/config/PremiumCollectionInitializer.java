
package com.shareshelf.config;

import com.shareshelf.entity.PremiumCollection;
import com.shareshelf.repository.PremiumCollectionRepository;
import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

import java.math.BigDecimal;

@Configuration
public class PremiumCollectionInitializer {

    @Bean
    CommandLineRunner initializePremiumCollections(PremiumCollectionRepository repository) {
        return args -> {
            if (!repository.existsByName("Klasik Edebiyat Seçkisi")) {
                PremiumCollection collection = PremiumCollection.builder()
                        .name("Klasik Edebiyat Seçkisi")
                        .description("Dünya edebiyatının unutulmaz klasiklerinden oluşan özel dijital koleksiyon.")
                        .price(new BigDecimal("100.00"))
                        .imageUrl("https://images.unsplash.com/photo-1512820790803-83ca734da794")
                        .active(true)
                        .build();

                repository.save(collection);
            }
        };
    }
}
