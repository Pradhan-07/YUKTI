import { Link } from 'react-router-dom';

export function NotFoundPage() {
  return (
    <div className="bg-[#f0f2f9] py-24 px-4 text-center">
      <div className="container-page max-w-[520px] bg-[#ffffff] border border-[#cccccc] rounded-[16px] p-10 space-y-5">
        <span className="inline-block px-3 py-1 rounded-[6px] bg-[#60cdff] type-ui-small text-[#000000]">
          404
        </span>
        <h1 className="type-heading-lg text-[#000000]">Page not found</h1>
        <p className="type-body-md text-[#545d68]">
          The page you requested does not exist on Yukti IAS.
        </p>
        <div className="flex flex-wrap justify-center gap-3 pt-2">
          <Link to="/" className="button-primary px-6 py-3 inline-flex items-center">
            Back to home
          </Link>
          <Link to="/batches" className="button-outlined px-6 py-3 inline-flex items-center">
            Explore batches
          </Link>
        </div>
      </div>
    </div>
  );
}
