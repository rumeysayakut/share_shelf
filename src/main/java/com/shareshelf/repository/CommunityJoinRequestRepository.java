
package com.shareshelf.repository;

import com.shareshelf.entity.CommunityJoinRequest;
import com.shareshelf.entity.CommunityJoinRequestStatus;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface CommunityJoinRequestRepository
        extends JpaRepository<CommunityJoinRequest, Long> {

    Optional<CommunityJoinRequest> findByCommunityIdAndUserId(
            Long communityId,
            Long userId
    );

    List<CommunityJoinRequest> findAllByCommunityIdAndStatusOrderByRequestedAtDesc(
            Long communityId,
            CommunityJoinRequestStatus status
    );

    boolean existsByCommunityIdAndUserIdAndStatus(
            Long communityId,
            Long userId,
            CommunityJoinRequestStatus status
    );
}
