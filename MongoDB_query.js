//Find all the topics and tasks which are thought in the month of October
db.topics.aggregate([
    {
        $project:{
            'topic_name':1,
            'date':'$taught_date',
            'month':{$month:'$taught_date'},
            'year':{$year:'$taught_date'}
        }
    },
    {
        $match:{
            'month':10,
            'year':2020
        }
    },
    {
        $project:{
            'topic_name':1,
            'date':1
        }
    }
]).pretty()

//Tasks
db.tasks.aggregate([
    {
        $project:{
            'task_name':1,
            'date':'$due_date',
            'month':{$month:'$due_date'},
            'year':{$year:'$due_date'}
        }
    },{
        $match:{
            'month':10,
            'year':2020
        }
    },
    {
        $project:{
            'task_name':1,
            'date':1
        }
    }
]).pretty()

//Find all the company drives which appeared between 15 oct-2020 and 31-oct-2020
db.company_drives.aggregate([
    {
        $project: {
            'company_name': 1,
            'date': '$drive_date',
            'day':   { $dayOfMonth: '$drive_date' },
            'month': { $month:      '$drive_date' },
            'year':  { $year:       '$drive_date' }
        }
    },
    {
        $match: {
            'year':  { $eq: 2020 },
            'month': { $eq: 10 },
            'day':   { $gte: 15, $lte: 31 }
        }
    },
    {
        $project: {
            'company_name': 1,
            'date': 1
        }
    }
]).pretty()

//Find all the company drives and students who are appeared for the placement.
db.company_drives.aggregate([
    {
        $lookup:{
            from:'users',
            localField:'appeared_students',
            foreignField:'user_id',
            as:'student_details'
        }
    },{
        $project:{
            'company_name':1,
            'drive_date':1,
            'student_details.name':1,
            'student_details.email':1,
            'students_details.batch':1
        }
    }
]).pretty()

//Find the number of problems solved by the user in codekata
db.codekata.aggregate([
    {
        $lookup: {
            from: 'users',
            localField: 'user_id',
            foreignField: 'user_id',
            as: 'user_details'
        }
    },
    {
        $project: {
            'Name': {
                $arrayElemAt: ['$user_details.name', 0]
            },
            'Email': {
                $arrayElemAt: ['$user_details.email', 0]
            },
            'Problems Solved': '$problems_solved',
            'Total Problems':  '$total_problems'
        }
    },
    {
        $sort: { 'Problems Solved': -1 }
    }
]).pretty()

//Find all the mentors with who has the mentee's count more than 15
db.mentors.aggregate([
    {
        $project:{
            'mentor_name':1,
            'email':1,
            'mentees_count':{
                $size:'$mentees'
            }
        }
    },
    {
        $match:{
            'mentees_count':{
                $gte:15
            }
        }
    },
    {
        $project:{
            'Mentor Name':'$mentor_name',
            'Email':'$email',
            'Mentees Count':'$mentees_count'
        }
    }
]).pretty()

//Find the number of users who are absent and task is not submitted  between 15 oct-2020 and 31-oct-2020
db.attendance.aggregate([
    {
        $match: {
            'status': 'absent',
            'date': {
                $gte: ISODate("2020-10-15T00:00:00Z"),
                $lte: ISODate("2020-10-31T00:00:00Z")
            }
        }
    },
    {
        $lookup: {
            from: 'users',
            localField: 'user_id',
            foreignField: 'user_id',
            as: 'userDetails'
        }
    },
    {
        $lookup: {
            from: 'tasks',
            localField: 'user_id',
            foreignField: 'submitted_by',
            as: 'taskDetails'
        }
    },
    {
        $match: {
            'taskDetails': { $eq: [] }
        }
    },
    {
        $project: {
            'Name': {
                $arrayElemAt: ['$userDetails.name', 0]
            },
            'Email': {
                $arrayElemAt: ['$userDetails.email', 0]
            },
            'Batch': {
                $arrayElemAt: ['$userDetails.batch', 0]
            },
            'Attendance Status': '$status',
            'Date': '$date',
            '_id': 0
        }
    }
]).pretty()