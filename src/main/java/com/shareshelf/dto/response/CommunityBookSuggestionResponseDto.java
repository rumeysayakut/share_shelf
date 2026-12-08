
package com.shareshelf.dto.response;

import lombok.Builder;
import lombok.Getter;

import java.time.LocalDateTime;

@Getter
@Builder
public class CommunityBookSuggestionResponseDto {

    private Long id;
    private String title;
    private String author;
    private String coverImageUrl;
    private String reason;
    private Long suggestedById;
    private String suggestedByName;
    private LocalDateTime createdAt;
}
