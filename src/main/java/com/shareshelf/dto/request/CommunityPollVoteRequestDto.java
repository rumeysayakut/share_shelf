
package com.shareshelf.dto.request;

import jakarta.validation.constraints.NotNull;
import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class CommunityPollVoteRequestDto {

    @NotNull(message = "Bir kitap seçmelisiniz.")
    private Long suggestionId;
}
