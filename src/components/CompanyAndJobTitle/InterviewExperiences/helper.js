import {
  formatSalaryAmount,
  formatSalaryAmountRange,
  formatSalaryType,
} from 'common/formatter';

export const formatSalary = salary => {
  if (!salary) {
    return '-';
  }

  const { amount, type } = salary;

  return `${formatSalaryAmount(amount)} / ${formatSalaryType(type)}`;
};

export const formatSalaryRange = salary => {
  if (!salary) {
    return '';
  }

  return `${formatSalaryAmountRange(salary)} / ${formatSalaryType(
    salary.type,
  )}`;
};
