FROM node:20-alpine

#setting workdir
WORKDIR /app

#Copy code to the container
COPY . .

#install the npm modules
RUN npm install
RUN npm run build
#Run application in dev mode
CMD npm run start

#application will run on 4000 port in the container
EXPOSE 4000
