
package com.shareshelf.repository;

import com.shareshelf.entity.CommunityBookSuggestion;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface CommunityBookSuggestionRepository
        extends JpaRepository<CommunityBookSuggestion, Long> {

    List<CommunityBookSuggestion> findAllByCommunityIdOrderByCreatedAtDesc(
            Long communityId
    );

    Optional<CommunityBookSuggestion> findByIdAndCommunityId(
            Long id,
            Long communityId
    );
}
