
package com.shareshelf.repository;

import com.shareshelf.entity.CommunityBookPoll;
import org.springframework.data.jpa.repository.JpaRepository;

import java.time.LocalDateTime;
import java.util.List;

public interface CommunityBookPollRepository
        extends JpaRepository<CommunityBookPoll, Long> {

    List<CommunityBookPoll> findAllByCommunityIdOrderByCreatedAtDesc(
            Long communityId
    );

    boolean existsByCommunityIdAndStartsAtLessThanAndEndsAtGreaterThan(
            Long communityId,
            LocalDateTime endsAt,
            LocalDateTime startsAt
    );
}
