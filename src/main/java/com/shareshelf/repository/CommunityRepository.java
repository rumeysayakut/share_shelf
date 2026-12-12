
package com.shareshelf.repository;

import com.shareshelf.entity.Community;
import com.shareshelf.entity.CommunityVisibility;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface CommunityRepository extends JpaRepository<Community, Long> {

    List<Community> findAllByVisibilityAndDeletedAtIsNullOrderByCreatedAtDesc(
            CommunityVisibility visibility
    );

    List<Community> findAllByDeletedAtIsNullOrderByCreatedAtDesc();

    Optional<Community> findByIdAndDeletedAtIsNull(Long id);
}
