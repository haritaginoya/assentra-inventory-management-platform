import React from 'react'
import './ManageCategory.css'
import CategoryForm from '../../comonents/CategoryForm/CategoryForm'
import CategoryList from '../../comonents/CategoryList/CategoryList'

const ManageCategory = () => {
    return (
        <div className="mc-container">
            <div className="mc-left">
                <CategoryForm />
            </div>

            <div className="mc-right">
                <CategoryList />
            </div>
        </div>
    )
}

export default ManageCategory
