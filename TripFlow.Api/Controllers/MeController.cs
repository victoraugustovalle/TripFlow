using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using TripFlow.Api.Authorization;
using TripFlow.Application.Auth;
using TripFlow.Application.Auth.DTOs;
using TripFlow.Application.Journal;
using TripFlow.Application.Journal.DTOs;

namespace TripFlow.Api.Controllers;

[Route("api/me")]
[Authorize]
public class MeController : ApiControllerBase
{
    private readonly JournalService _journalService;
    private readonly AuthService _authService;

    public MeController(JournalService journalService, AuthService authService)
    {
        _journalService = journalService;
        _authService = authService;
    }

    /// <summary>Todas as viagens concluidas de que o usuario autenticado participou, com o
    /// resumo de cada uma (gasto total, nota media) - a linha do tempo pessoal de viagens,
    /// atravessando a particao por Trip que domina o resto da API.</summary>
    [HttpGet("journal")]
    public async Task<ActionResult<MyJournalDto>> GetJournal(CancellationToken ct)
    {
        return Ok(await _journalService.GetMyJournalAsync(User.GetUserId(), ct));
    }

    /// <summary>Atualiza o nome de exibicao da conta - propaga pro DisplayName ja salvo em
    /// cada participacao do usuario (senao o nome novo nao apareceria em nenhuma viagem ja
    /// aceita).</summary>
    [HttpPut("profile")]
    public async Task<ActionResult<UserDto>> UpdateProfile([FromBody] UpdateProfileRequest request, CancellationToken ct)
    {
        return FromResult(await _authService.UpdateProfileAsync(User.GetUserId(), request, ct));
    }
}
