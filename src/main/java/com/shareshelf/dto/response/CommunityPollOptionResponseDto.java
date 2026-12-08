
package com.shareshelf.dto.response;

import lombok.Builder;
import lombok.Getter;

@Getter
@Builder
public class CommunityPollOptionResponseDto {

    private Long suggestionId;
    private String title;
    private String author;
    private String coverImageUrl;
    private String suggestedByName;
    private long voteCount;
    private boolean currentUserVote;
}
