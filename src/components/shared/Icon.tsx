import CloseIcon from '@public/icons/close-icon.svg';
import DownloadIcon from '@public/icons/download-icon.svg';
import NoData from '@public/icons/no-data.svg';
import AllocateAssetIcon from '@public/icons/allocate-asset-icon.svg';
import EmployeeAssetsCard from '@public/icons/employee-assets-card.svg';
import SuccessSvgEdited from '@public/icons/success-svg-edited.svg';
import PlusIcon from '@public/icons/plus-icon.svg';

import React from 'react';

export type IconProps = {
  name: IconNames;
} & React.SVGProps<SVGSVGElement>;

export type IconNames = 'close' | 'download' | 'nodata' | 'allocateAsset' | 'employeeAssetsCard' | 'successSvgEdited' | 'plusIcon';

const icons: { [key: string]: any } = {
  close: CloseIcon,
  download: DownloadIcon,
  nodata: NoData,
  allocateAsset: AllocateAssetIcon,
  employeeAssetsCard: EmployeeAssetsCard,
  successSvgEdited: SuccessSvgEdited,
  plusIcon: PlusIcon,
};

export const Icon = ({ name, fill, ...rest }: IconProps) => {
  if (!name) return <></>;

  if (!icons[name]) {
    return <></>;
  }
  const Component = icons[name];
  return <Component fill={fill} {...rest} />;
};
