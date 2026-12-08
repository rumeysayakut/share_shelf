
package com.shareshelf.dto.response;

import lombok.Builder;
import lombok.Getter;

@Getter
@Builder
public class CommunityPollOptionResponseDto {

    private Long optionId;
    private String title;
    private String author;
    private long voteCount;
    private boolean currentUserVote;
}
