const getUserInfo = () => {

    const user = JSON.parse(localStorage.getItem("user"));
    return user;
}

export default getUserInfo;