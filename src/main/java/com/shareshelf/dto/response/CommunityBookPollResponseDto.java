
package com.shareshelf.dto.response;

import lombok.Builder;
import lombok.Getter;

import java.time.LocalDateTime;
import java.util.List;

@Getter
@Builder
public class CommunityBookPollResponseDto {

    private Long id;
    private String title;
    private LocalDateTime startsAt;
    private LocalDateTime endsAt;
    private String createdByName;
    private boolean active;
    private Long currentUserVoteId;
    private List<CommunityPollOptionResponseDto> options;
}
