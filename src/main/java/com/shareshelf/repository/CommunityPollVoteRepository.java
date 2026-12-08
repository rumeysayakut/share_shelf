
package com.shareshelf.repository;

import com.shareshelf.entity.CommunityPollVote;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface CommunityPollVoteRepository
        extends JpaRepository<CommunityPollVote, Long> {

    Optional<CommunityPollVote> findByPollIdAndUserId(
            Long pollId,
            Long userId
    );

    List<CommunityPollVote> findAllByPollId(Long pollId);

    long countByPollIdAndSuggestionId(Long pollId, Long suggestionId);
}
