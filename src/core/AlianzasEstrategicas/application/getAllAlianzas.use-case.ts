import { IAlianzaRepository } from '../domain/alianza.repository';

export const getAllAlianzasUseCase = (repository: IAlianzaRepository) => {
    return repository.getAllAlianzas;
}
