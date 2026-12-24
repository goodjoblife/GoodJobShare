import PropTypes from 'prop-types';
import React from 'react';
import { Link } from 'react-router-dom';

import { useShareLink } from 'hooks/experiments';

import Banner1Img from './banner2_2x.jpg';
import styles from './Banners.module.css';

const Banner1 = ({ className }) => {
  const shareLink = useShareLink();
  return (
    <Link to={shareLink} className={className}>
      <img
        src={Banner1Img}
        alt="職場透明化運動進行中"
        className={styles.banner1}
      />
    </Link>
  );
};

Banner1.propTypes = {
  className: PropTypes.string,
};

export default Banner1;
