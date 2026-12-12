
package com.shareshelf.repository;

import com.shareshelf.entity.CommunityBookPoll;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface CommunityBookPollRepository
        extends JpaRepository<CommunityBookPoll, Long> {

    List<CommunityBookPoll> findAllByCommunityIdOrderByCreatedAtDesc(
            Long communityId
    );
}
