
package com.shareshelf.dto.request;

import com.shareshelf.entity.CommunityPollPeriod;
import jakarta.validation.Valid;
import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.NotNull;
import lombok.Getter;
import lombok.Setter;

import java.time.LocalDateTime;
import java.util.List;

@Getter
@Setter
public class CommunityBookPollRequestDto {

    @NotNull(message = "Oylama dönemi seçilmelidir.")
    private CommunityPollPeriod period;

    @NotNull(message = "Başlangıç tarihi gereklidir.")
    private LocalDateTime startsAt;

    @NotNull(message = "Bitiş tarihi gereklidir.")
    private LocalDateTime endsAt;

    @NotEmpty(message = "Oylamaya en az bir kitap eklemelisiniz.")
    @Valid
    private List<CommunityPollBookRequestDto> books;
}
