import React from 'react'

const NotFound = ({text}) => {
  return (
    <div className='col-12'>
        <div className='card shadow border-0 py-5 text-center'>
            <h4> {text ? text : 'Record not found'}</h4>
            <p>We couldn't find any matching record. please adjust your search or filter and try again. </p>
        </div>
      
    </div>
  )
}

export default NotFound
