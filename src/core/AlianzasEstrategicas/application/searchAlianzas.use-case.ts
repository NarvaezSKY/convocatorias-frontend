import { IAlianzaRepository } from '../domain/alianza.repository';

export const searchAlianzasUseCase = (repository: IAlianzaRepository) => {
    return repository.searchAlianzas;
}
