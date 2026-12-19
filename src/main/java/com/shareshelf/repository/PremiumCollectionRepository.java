package com.shareshelf.repository;

import com.shareshelf.entity.PremiumCollection;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface PremiumCollectionRepository extends JpaRepository<PremiumCollection, Long> {

    List<PremiumCollection> findAllByActiveTrue();

    Optional<PremiumCollection> findByName(String name);

    boolean existsByName(String name);
}