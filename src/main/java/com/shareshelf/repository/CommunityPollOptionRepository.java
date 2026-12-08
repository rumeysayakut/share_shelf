
package com.shareshelf.repository;

import com.shareshelf.entity.CommunityPollOption;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface CommunityPollOptionRepository
        extends JpaRepository<CommunityPollOption, Long> {

    List<CommunityPollOption> findAllByPollIdOrderByCreatedAtAsc(Long pollId);

    Optional<CommunityPollOption> findByIdAndPollId(Long id, Long pollId);
}
