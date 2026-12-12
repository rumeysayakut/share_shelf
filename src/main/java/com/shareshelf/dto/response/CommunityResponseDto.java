
package com.shareshelf.dto.response;

import com.shareshelf.entity.CommunityJoinRequestStatus;
import com.shareshelf.entity.CommunityMemberRole;
import com.shareshelf.entity.CommunityVisibility;
import lombok.Builder;
import lombok.Getter;
import lombok.Setter;

import java.time.LocalDateTime;

@Getter
@Setter
@Builder
public class CommunityResponseDto {

    private Long id;
    private String name;
    private String description;
    private String coverImageUrl;
    private CommunityVisibility visibility;
    private Long creatorId;
    private String creatorName;
    private long memberCount;
    private boolean currentUserMember;
    private CommunityMemberRole currentUserRole;
    private CommunityJoinRequestStatus currentUserJoinRequestStatus;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
}
