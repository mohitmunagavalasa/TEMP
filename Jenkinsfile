def port = 0
def lastSuccessfulBuildID = 0
def envr = ''
def branch = env.BRANCH_NAME
def webhookUrl = ''

def agentLabel() {
    if ("${env.BRANCH_NAME.toLowerCase()}" == 'main')
        return 'PTVSER01'
    else
        return 'ubuntu'
}

@Library('SonarQubeAnalysis') _
pipeline {
  agent {label agentLabel()}
  //to stop previous build
  options {
       disableConcurrentBuilds(abortPrevious: true) 
    }
  stages {
    stage('Git pull') {
      steps {
            cleanWs()
            script {
                git branch:env.BRANCH_NAME, credentialsId: 'readonly', url: 'https://gitlab.pal.tech/internal-apps/quixr/quixr-app.git'
                branch = "${env.BRANCH_NAME.toLowerCase()}"
                        
                if (("$branch").matches('develop')) {
                    envr = 'dev'
                    port = '9304'
                    branch = 'dev'
                    webhookUrl = 'https://paltech0.webhook.office.com/webhookb2/1ce07c79-9b4b-4e81-ab89-253715dccd77@1680abbe-1a01-4cb0-99e9-452fe05bf615/JenkinsCI/ba71cbf8e93f43c0b166cb349f787419/29c9e6e6-9d59-4de1-8120-b21d8cdc1705/V2uKcgIq85uh-xMBjn8Ny6WgdhHgbiggN0RFk_IShci281'
                }

                else if (("$branch").matches('main')) {
                    envr = 'prod'
                    port = '9205'
                    branch = 'prod'
                    webhookUrl = 'https://paltech0.webhook.office.com/webhookb2/1ce07c79-9b4b-4e81-ab89-253715dccd77@1680abbe-1a01-4cb0-99e9-452fe05bf615/JenkinsCI/693a335c264d4612a153c9ef03d05e17/29c9e6e6-9d59-4de1-8120-b21d8cdc1705/V2NwCDqUGqRIKm6ll2_-e6sZDWOtdN6c04qp5DWRcKGVs1'
                }
                else if (("$branch").matches('qa')) {
                   envr = 'qa'
                    port = '9305'
                    branch = 'qa'
                    webhookUrl = 'https://paltech0.webhook.office.com/webhookb2/1ce07c79-9b4b-4e81-ab89-253715dccd77@1680abbe-1a01-4cb0-99e9-452fe05bf615/JenkinsCI/ba71cbf8e93f43c0b166cb349f787419/29c9e6e6-9d59-4de1-8120-b21d8cdc1705/V2uKcgIq85uh-xMBjn8Ny6WgdhHgbiggN0RFk_IShci281'
                }
          
              
                        

            def build = currentBuild.previousBuild
            while (build != null) {
                    if (build.result == 'SUCCESS') {
                      lastSuccessfulBuildID = build.id as Integer
                      break
                    }
                    build = build.previousBuild
                  }
                  
              echo "${port}"
              echo "${branch}"
              println lastSuccessfulBuildID
            }
        }
    }
    
    stage('Add Configuration') {
        steps {
            script {
                configFileProvider([configFile(fileId: "quixr-${branch}", variable: 'ENV_CONFIG')]) {
                    sh 'cp $ENV_CONFIG .env'
                }
            }
        }
    }


stage('Parallel Tasks') {
    parallel {
        stage('SonarQube Analysis') {
            when {
                expression {
                    def sonarqubeUrl = env.SONAR_HOST_URL
                    def isSonarQubeUp = false
                    script {
                        try {
                            def curlCommand = "curl -s -k --head --fail --connect-timeout 5 --max-time 10 \"${sonarqubeUrl}\""
                            def curlExitCode = sh(script: curlCommand, returnStatus: true)
                            if (curlExitCode == 0) {
                                isSonarQubeUp = true
                            } else {
                                echo "WARNING: SonarQube URL ${sonarqubeUrl} is not reachable (curl exit code: ${curlExitCode}). Skipping SonarQube Analysis stage."
                            }
                        } catch (Exception e) {
                            echo "ERROR during curl check: ${e.getMessage()}"
                            isSonarQubeUp = false
                        }
                    }
                    return isSonarQubeUp
                }
            }
            steps {
                script {
                    if (env.BRANCH_NAME == 'develop') {
                        Commonsonaranalysis(
                            SONAR_PROJECT_NAME: "quixr-fe-${env.BRANCH_NAME}"
                        )
                    }
                }
            }
        }
        stage('Build & Deploy') {
          stages {
              stage('Build Image') {
                   steps {
                      sh "docker build --build-arg ENV='${envr}' -t quixr-${branch}-b${BUILD_NUMBER} -f Dockerfile --no-cache ."
                    }
              }
              stage('Delete previous version') {
                steps{
                   sh "docker container stop \$(docker container ls -q --filter name=quixr-${branch})||true"
                   sh "docker container rm -f \$(docker container ps -a -q --filter name=quixr-${branch})||true"
                }
            }

             stage('run image') {
              steps {
               script {
                containerID = sh(
                 script: "docker run -d -p ${port}:4000 --network pt-net --name quixr-${branch} quixr-${branch}-b${BUILD_NUMBER}",
                 returnStdout: true
                 ).trim()

               echo "Container ID is ==> ${containerID}"
               sh "docker update --restart always ${containerID}"
               sh "docker rmi \$(docker images -f=reference=quixr-${branch}-b${lastSuccessfulBuildID} --format \"{{.ID}}\")||true"
        }
      }
    }
        //    stage('Trigger ZAP Scan Pipeline') {
        //      steps {
        //         script {
        //             if (env.BRANCH_NAME == 'develop') {
        //                 // Hardcoding the values for BASE_URL and APPLICATION_ROUTE
        //                 def baseUrl = 'https://dev-apps.pal.tech'
        //                 def appRoute = 'quixr'
       
        //                 // Triggering the scan-pipeline and passing the hardcoded values
        //                 def result = build(
        //                     job: 'dynamic_site_analysis', // The name of the pipeline you want to call
        //                     parameters: [
        //                         string(name: 'BASE_URL', value: baseUrl),
        //                         string(name: 'APPLICATION_ROUTE', value: appRoute)
        //                     ],
        //                     wait: true // Wait for the build to complete before proceeding
        //                 )
       
        //                 echo "Triggered pipeline result: ${result.getResult()}"
        //             }
        //         }
        //     }
        // }


          }
            
        }
    }
}




  /*  stage('Build Image') {
        steps {
        sh "docker build --build-arg ENV='${envr}' -t quixr-${branch}-b${BUILD_NUMBER} -f Dockerfile --no-cache ."
      }
    }*/
   /* stage('Build Image') {
    steps {
        script {
            if ("$branch".equals('react-oidc-integration')) {
                sh "docker build --build-arg ENV='${envr}' -t quixr-${branch}-b${BUILD_NUMBER} -f Dockerfile --no-cache ."
            } else if ("$branch".equals('role-switcher')){
                sh "docker build --build-arg ENV='${envr}' -t quixr-${branch}-b${BUILD_NUMBER} -f Dev-Dockerfile --no-cache ."
            }
        }
    }
}*/
  

   /* stage('Delete previous version') {
      steps{
        sh "docker container stop \$(docker container ls -q --filter name=quixr-${branch})||true"
        sh "docker container rm -f \$(docker container ps -a -q --filter name=quixr-${branch})||true"
      }
    }

    stage('run image') {
      steps {
        script {
          containerID = sh(
            script: "docker run -d -p ${port}:4000 --network pt-net --name quixr-${branch} quixr-${branch}-b${BUILD_NUMBER}",
            returnStdout: true
          ).trim()

          echo "Container ID is ==> ${containerID}"
          sh "docker update --restart always ${containerID}"
          sh "docker rmi \$(docker images -f=reference=quixr-${branch}-b${lastSuccessfulBuildID} --format \"{{.ID}}\")||true"
        }
      }
    }

      stage('Trigger ZAP Scan Pipeline') {
            steps {
                script {
                    if (env.BRANCH_NAME == 'develop') {
                        // Hardcoding the values for BASE_URL and APPLICATION_ROUTE
                        def baseUrl = 'https://dev-apps.pal.tech'
                        def appRoute = 'quixr'
       
                        // Triggering the scan-pipeline and passing the hardcoded values
                        def result = build(
                            job: 'dynamic_site_analysis', // The name of the pipeline you want to call
                            parameters: [
                                string(name: 'BASE_URL', value: baseUrl),
                                string(name: 'APPLICATION_ROUTE', value: appRoute)
                            ],
                            wait: true // Wait for the build to complete before proceeding
                        )
       
                        echo "Triggered pipeline result: ${result.getResult()}"
                    }
                }
            }
        }*/
  }

   post {
     always {
      script {
       emailext (
         subject: "Please Check the Status of Quixr Pipeline",
         body: """<html>
                    <body>
                        <p>Build Status: <strong>${currentBuild.currentResult}</strong></p>
                        <p><strong>Branch: ${env.BRANCH_NAME}</strong></p>
                        <p>Check the <a href="${env.JENKINS_URL}job/quixr/job/quixr/job/${BRANCH_NAME}/">Jenkins Job</a></p>
                        <p>Check the <a href="https://gitlab.pal.tech/internal-apps/quixr.git">Repository</a></p>
                    </body>
                  </html>""",
          to: 'quixr-qa - Internal-Apps <ca358387.pal.tech@in.teams.ms>',
          from: 'jenkins.pal.tech',
          mimeType:'text/html'
       )
      }
     }
   }

   /*post {
    always {
        script {
            office365ConnectorSend (
                webhookUrl: webhookUrl,
                message: "Please find status of pipeline: Status-<strong>${currentBuild.currentResult}</strong><br>Jenkins URL: ${env.JENKINS_URL}job/quixr/job/quixr/job/${env.BRANCH_NAME}/<br><strong>Branch: ${env.BRANCH_NAME}</strong><br>Job: ${env.JOB_NAME}<br>Repository URL: https://gitlab.pal.tech/internal-apps/quixr.git"
  
               
        )
        
    }
  }
}*/


}


