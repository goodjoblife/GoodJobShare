import { groupJobTitles } from './groupJobTitles';

const toOptions = (names: string[]): { id: string; name: string }[] =>
  names.map(name => ({ id: `id-${name}`, name }));

describe('groupJobTitles', () => {
  it('places job titles sharing a prefix together, ordered by the given order', () => {
    expect(
      groupJobTitles(
        toOptions(['業務', '軟體工程師', '業務專員', '實習生', '軟體設計師']),
      ),
    ).toEqual(
      toOptions(['業務', '業務專員', '軟體工程師', '軟體設計師', '實習生']),
    );
  });

  it('does not group job titles that only share a suffix', () => {
    expect(
      groupJobTitles(toOptions(['業務專員', '實習生', '理賠專員'])),
    ).toEqual(toOptions(['業務專員', '實習生', '理賠專員']));
  });

  it('returns an empty list for no job titles', () => {
    expect(groupJobTitles([])).toEqual([]);
  });
});
