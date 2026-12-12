
package com.shareshelf.repository;

import com.shareshelf.entity.CommunityMember;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface CommunityMemberRepository extends JpaRepository<CommunityMember, Long> {

    Optional<CommunityMember> findByCommunityIdAndUserId(
            Long communityId,
            Long userId
    );

    boolean existsByCommunityIdAndUserIdAndLeftAtIsNull(
            Long communityId,
            Long userId
    );

    long countByCommunityIdAndLeftAtIsNull(Long communityId);

    List<CommunityMember> findAllByCommunityIdAndLeftAtIsNullOrderByJoinedAtAsc(
            Long communityId
    );
}
