module.exports = {
  transform: {
    "^.+\\.(ts|tsx)$": "babel-jest",  
  },
  testEnvironment: "jsdom",
  moduleNameMapper: {
    "^@/(.*)$": "<rootDir>/$1", 
  },
};
