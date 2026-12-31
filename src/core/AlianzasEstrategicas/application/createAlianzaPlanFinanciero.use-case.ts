import { IAlianzaPlanFinancieroRepository } from '../domain/alianza-plan-financiero.repository';

export const createAlianzaPlanFinancieroUseCase = (repository: IAlianzaPlanFinancieroRepository) => {
    return repository.createPlanFinanciero;
}
