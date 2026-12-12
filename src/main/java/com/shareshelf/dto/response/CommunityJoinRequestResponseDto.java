
package com.shareshelf.dto.response;

import com.shareshelf.entity.CommunityJoinRequestStatus;
import lombok.Builder;
import lombok.Getter;

import java.time.LocalDateTime;

@Getter
@Builder
public class CommunityJoinRequestResponseDto {

    private Long id;
    private Long userId;
    private String firstName;
    private String lastName;
    private CommunityJoinRequestStatus status;
    private LocalDateTime requestedAt;
}
