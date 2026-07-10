import React from 'react';

function App() {
  return (
    <div className="min-h-screen bg-gray-50 flex flex-col items-center justify-center p-6">
      <div className="max-w-2xl text-center space-y-8">
        <h1 className="text-5xl font-extrabold tracking-tight text-gray-900 sm:text-6xl">
          Welcome to the <span className="text-indigo-600">Future of Commerce</span>
        </h1>
        <p className="text-lg leading-8 text-gray-600">
          Our serverless microservices backend is fully operational. Next stop: integrating the Product Catalog and Shopping Cart!
        </p>
        <div className="flex items-center justify-center gap-x-6">
          <button className="rounded-md bg-indigo-600 px-3.5 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-indigo-500 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600">
            Browse Products
          </button>
          <a href="#" className="text-sm font-semibold leading-6 text-gray-900">
            Admin Login <span aria-hidden="true">→</span>
          </a>
        </div>
      </div>
    </div>
  );
}

export default App;