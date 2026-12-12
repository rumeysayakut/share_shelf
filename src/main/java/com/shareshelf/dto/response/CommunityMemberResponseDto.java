
package com.shareshelf.dto.response;

import com.shareshelf.entity.CommunityMemberRole;
import lombok.Builder;
import lombok.Getter;

import java.time.LocalDateTime;

@Getter
@Builder
public class CommunityMemberResponseDto {

    private Long userId;
    private String firstName;
    private String lastName;
    private CommunityMemberRole role;
    private LocalDateTime joinedAt;
}
