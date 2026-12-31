import { IAlianzaPlanFinancieroRepository } from '../domain/alianza-plan-financiero.repository';

export const updateAlianzaPlanFinancieroUseCase = (repository: IAlianzaPlanFinancieroRepository) => {
    return repository.updatePlanFinanciero;
}
