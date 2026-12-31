import { JobTitleOption } from 'apis/queryCompanyJobTitles';

// 兩個字以上的共同前綴才視為同一群，避免「專員」這種常見字尾
// 把互不相關的職稱（業務專員、理賠專員…）誤連成一大群。
const PREFIX_THRESHOLD = 2;

type RankedJobTitle = {
  item: JobTitleOption;
  rank: number;
};

const compareName = (a: RankedJobTitle, b: RankedJobTitle): number =>
  a.item.name < b.item.name ? -1 : a.item.name > b.item.name ? 1 : 0;

const isSameGroup = (a: RankedJobTitle, b: RankedJobTitle): boolean =>
  a.item.name.length >= PREFIX_THRESHOLD &&
  a.item.name.slice(0, PREFIX_THRESHOLD) ===
    b.item.name.slice(0, PREFIX_THRESHOLD);

// 依字首前綴把相近職稱分在同一群，例如「前端」「前端工程師」
// 群組本身不會被渲染成任何標題／分隔線，單純決定 flat list 的排列順序，
// 讓相關職稱在畫面上自然鄰近，藉此輔助使用者尋找。
export const groupJobTitles = (items: JobTitleOption[]): JobTitleOption[] =>
  items
    .map((item, rank) => ({ item, rank }))
    .sort(compareName)
    .reduce<RankedJobTitle[][]>((groups, current) => {
      const lastGroup = groups[groups.length - 1];
      return lastGroup && isSameGroup(lastGroup[0], current)
        ? [...groups.slice(0, -1), [...lastGroup, current]]
        : [...groups, [current]];
    }, [])
    .map(group => [...group].sort((a, b) => a.rank - b.rank))
    .sort((a, b) => a[0].rank - b[0].rank)
    .flatMap(group => group.map(({ item }) => item));
