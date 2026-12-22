import PropTypes from 'prop-types';
import qs from 'qs';
import React from 'react';

import HelmetMeta from 'common/HelmetMeta';
import SalaryWorkTimeOgImage from 'images/og/salary-work-time.jpg';
import { formatCanonicalPath } from 'utils/helmetHelper';

const SearchPageHelmet = ({ keyword, page }) => {
  const title = `查詢${keyword}的結果 - 第${page}頁`;
  const description = `查詢${keyword}的薪水、加班狀況、面試心得、評價資料的結果`;

  const query = page > 1 ? { q: keyword, p: page } : { q: keyword };
  const url = formatCanonicalPath(
    `/search${qs.stringify(query, { addQueryPrefix: true })}`,
  );

  return (
    <HelmetMeta
      title={title}
      description={description}
      url={url}
      image={SalaryWorkTimeOgImage}
    />
  );
};

SearchPageHelmet.propTypes = {
  keyword: PropTypes.string.isRequired,
  page: PropTypes.number.isRequired,
};

export default SearchPageHelmet;
