import Link from 'next/link';
import FeatureListing from '../listing-details-sidebar.tsx/FeatureListing';
import {canRequestVisit, inquiryHref} from '@/lib/web-inquiries';

interface SidebarProps {
  property: any;
}

const Sidebar = ({property}: SidebarProps) => {
  const visit = canRequestVisit(property);
  return (
    <div className='col-xl-4 col-lg-8 me-auto ms-auto'>
      <div className='theme-sidebar-one dot-bg p-30 ms-xxl-3 lg-mt-80'>
        <div className='tour-schedule bg-white border-20 p-30 mb-40'>
          <h5 className='mb-20'>{visit ? '¿Querés conocer esta propiedad?' : 'Busco una propiedad similar'}</h5>
          <Link href={visit ? inquiryHref('visit', property._id) : '/contact'} className='btn-two' prefetch={false}>
            {visit ? 'Coordinar una visita' : 'Contactar a Propietas'}
          </Link>
        </div>
        <FeatureListing />
      </div>
    </div>
  );
};

export default Sidebar;
