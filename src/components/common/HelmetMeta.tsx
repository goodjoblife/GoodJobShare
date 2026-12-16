import React from 'react';
import Helmet from 'react-helmet';

import { SITE_NAME } from 'constants/helmetData';
import { formatTitle } from 'utils/helmetHelper';

type HelmetMetaProps = {
  title: string;
  description: string;
  url: string;
  keywords?: string;
  image?: string;
};

const HelmetMeta: React.FC<HelmetMetaProps> = ({
  title,
  description,
  url,
  keywords,
  image,
}) => (
  <Helmet>
    <title itemProp="name" lang="zh-TW">
      {title}
    </title>
    <meta name="description" content={description} />
    <meta property="og:title" content={formatTitle(title, SITE_NAME)} />
    <meta property="og:description" content={description} />
    {keywords && <meta name="keywords" content={keywords} />}
    <meta property="og:url" content={url} />
    {image && <meta property="og:image" content={image} />}
    <link rel="canonical" href={url} />
  </Helmet>
);

export default HelmetMeta;
